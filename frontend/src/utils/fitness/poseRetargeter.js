/**
 * Pure Character-Space Joint Retargeter for `RiggedFigure.glb`.
 * Uses Three.js vector/quaternion math (runs identically in WebGL and headless Node tests)
 * to aim each skeletal bone along an anatomically verified target vector rather than guessing
 * non-uniform glTF Euler bind orientations.
 *
 * Character space convention (matches Z_UP rotated upright by -PI/2 around X):
 *   +X = Character Left, -X = Character Right
 *   +Y = Up
 *   +Z = Forward (facing viewer)
 */

import * as THREE from 'three'
import { samplePoseAtTime } from './poseAnimations.js'

const TMP_WORLD_Q = new THREE.Quaternion()
const TMP_INV_PARENT_Q = new THREE.Quaternion()
const TMP_PARENT_WORLD_Q = new THREE.Quaternion()
const TMP_DELTA_Q = new THREE.Quaternion()
const TMP_POS_A = new THREE.Vector3()
const TMP_POS_B = new THREE.Vector3()
const TMP_CUR_DIR = new THREE.Vector3()
const TMP_DES_DIR = new THREE.Vector3()

/**
 * Captures the clean bind-pose local transforms so every frame starts from rest.
 */
export function captureRestPose(root) {
  const map = new Map()
  root.traverse((obj) => {
    map.set(obj.name || obj.uuid, {
      pos: obj.position.clone(),
      quat: obj.quaternion.clone(),
    })
  })
  return map
}

export function restoreRestPose(root, restMap) {
  root.traverse((obj) => {
    const entry = restMap.get(obj.name || obj.uuid)
    if (entry) {
      obj.position.copy(entry.pos)
      obj.quaternion.copy(entry.quat)
    }
  })
}

/**
 * Rotates `bone` smoothly so the vector from `bone` to `childBone` aligns with `desiredWorldDir`.
 */
function aimBoneWorld(bone, childBone, desiredWorldDir) {
  if (!bone || !childBone) return
  bone.updateWorldMatrix(true, false)
  childBone.updateWorldMatrix(true, false)

  bone.getWorldPosition(TMP_POS_A)
  childBone.getWorldPosition(TMP_POS_B)
  TMP_CUR_DIR.subVectors(TMP_POS_B, TMP_POS_A)
  if (TMP_CUR_DIR.lengthSq() < 1e-8) return
  TMP_CUR_DIR.normalize()

  TMP_DES_DIR.copy(desiredWorldDir).normalize()
  TMP_DELTA_Q.setFromUnitVectors(TMP_CUR_DIR, TMP_DES_DIR)

  bone.getWorldQuaternion(TMP_WORLD_Q)
  const newWorldQ = TMP_DELTA_Q.multiply(TMP_WORLD_Q)

  if (bone.parent) {
    bone.parent.getWorldQuaternion(TMP_PARENT_WORLD_Q)
    TMP_INV_PARENT_Q.copy(TMP_PARENT_WORLD_Q).invert()
    bone.quaternion.copy(TMP_INV_PARENT_Q).multiply(newWorldQ)
  } else {
    bone.quaternion.copy(newWorldQ)
  }
  bone.updateMatrixWorld(true)
}

/**
 * Applies a sampled pose spec (`squat`, `bicep-curl`, `lateral-raise`, etc.)
 * to a loaded/cloned `RiggedFigure` root positioned upright inside a character container.
 */
export function applyPoseToRig(characterContainer, modelRoot, restMap, animationKey, progress01) {
  const pose = samplePoseAtTime(animationKey, progress01)
  if (!pose || !modelRoot || !restMap) return null

  restoreRestPose(modelRoot, restMap)
  characterContainer.rotation.set(pose.rootPitchRad || 0, 0, 0)
  characterContainer.position.set(0, pose.hipHeightOffset || 0, 0)
  characterContainer.updateMatrixWorld(true)

  const byName = {}
  modelRoot.traverse((obj) => {
    if (obj.name) byName[obj.name] = obj
  })

  // Torso lean forward (+Z) or backward (-Z) relative to upright
  const spineForward = Math.sin(pose.spineLeanRad || 0)
  const spineUp = Math.cos(pose.spineLeanRad || 0)
  const spineVec = new THREE.Vector3(0, spineUp, spineForward).applyAxisAngle(
    new THREE.Vector3(1, 0, 0),
    pose.rootPitchRad || 0,
  )
  aimBoneWorld(byName.torso_joint_1, byName.torso_joint_2, spineVec)
  aimBoneWorld(byName.torso_joint_2, byName.torso_joint_3, spineVec)
  aimBoneWorld(byName.torso_joint_3, byName.neck_joint_1, spineVec)

  // Thigh & shin directions (apply root pitch too so pushup/plank/glute-bridge match torso plane)
  const rootRotAxis = new THREE.Vector3(1, 0, 0)
  const rootPitch = pose.rootPitchRad || 0

  const solveLeg = (hipJoint, kneeJoint, ankleJoint, hipFlex, kneeFlex) => {
    const thighDir = new THREE.Vector3(0, -Math.cos(hipFlex), Math.sin(hipFlex)).applyAxisAngle(
      rootRotAxis,
      rootPitch,
    )
    aimBoneWorld(hipJoint, kneeJoint, thighDir)

    const shinPitch = hipFlex - kneeFlex // positive = angled forward, negative = bent back
    const shinDir = new THREE.Vector3(0, -Math.cos(shinPitch), Math.sin(shinPitch)).applyAxisAngle(
      rootRotAxis,
      rootPitch,
    )
    aimBoneWorld(kneeJoint, ankleJoint, shinDir)
  }

  solveLeg(
    byName.leg_joint_L_1,
    byName.leg_joint_L_2,
    byName.leg_joint_L_3,
    pose.hipFlexionRad || 0,
    pose.kneeFlexionRad || 0,
  )
  solveLeg(
    byName.leg_joint_R_1,
    byName.leg_joint_R_2,
    byName.leg_joint_R_3,
    pose.backHipExtRad !== undefined ? pose.backHipExtRad : pose.hipFlexionRad || 0,
    pose.backKneeFlexRad !== undefined ? pose.backKneeFlexRad : pose.kneeFlexionRad || 0,
  )

  // Arms: upper arm pitch (+Z forward) & abduction (+X for L, -X for R), forearm elbow flexion
  const solveArm = (shJoint, elJoint, wrJoint, sideSign) => {
    const abduct = pose.shoulderAbductRad || 0.12
    const pitch = pose.shoulderPitchRad || 0.08
    const elbowFlex = pose.elbowFlexionRad || 0.15

    const upperDir = new THREE.Vector3(
      sideSign * Math.sin(abduct),
      -Math.cos(pitch) * Math.cos(abduct),
      Math.sin(pitch),
    ).applyAxisAngle(rootRotAxis, rootPitch)

    aimBoneWorld(shJoint, elJoint, upperDir)

    const forearmPitch = pitch + elbowFlex
    const lowerDir = new THREE.Vector3(
      sideSign * Math.sin(abduct) * Math.cos(elbowFlex * 0.4),
      -Math.cos(forearmPitch) * Math.cos(abduct),
      Math.sin(forearmPitch),
    ).applyAxisAngle(rootRotAxis, rootPitch)

    aimBoneWorld(elJoint, wrJoint, lowerDir)
  }

  solveArm(byName.arm_joint_L_1, byName.arm_joint_L_2, byName.arm_joint_L_3, 1)
  solveArm(byName.arm_joint_R_1, byName.arm_joint_R_2, byName.arm_joint_R_3, -1)

  characterContainer.updateMatrixWorld(true)

  // Auto-ground character smoothly above y = 0.02 using feet/hand support lowest Y
  const supportJoints = [
    byName.leg_joint_L_5 || byName.leg_joint_L_3,
    byName.leg_joint_R_5 || byName.leg_joint_R_3,
    byName.arm_joint_L_3,
    byName.arm_joint_R_3,
  ].filter(Boolean)
  let minY = Infinity
  for (const j of supportJoints) {
    j.getWorldPosition(TMP_POS_A)
    if (TMP_POS_A.y < minY) minY = TMP_POS_A.y
  }
  if (Number.isFinite(minY)) {
    characterContainer.position.y += 0.04 - minY
    characterContainer.updateMatrixWorld(true)
  }

  return byName
}
