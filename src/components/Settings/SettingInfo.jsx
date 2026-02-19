import React, { useState } from 'react'
import profile from "../../assets/raghav.png"

import { RiEdit2Fill } from "react-icons/ri";
import { AiFillMessage } from "react-icons/ai";
import { RiImageAddFill } from "react-icons/ri";

import { useDispatch, useSelector } from 'react-redux';
import { getAuth, updateProfile } from 'firebase/auth';
import { getDatabase, ref, set, update } from 'firebase/database';
import { getStorage, ref as sRef, uploadBytes, getDownloadURL } from "firebase/storage";

import { userNameUpdate, userStatusUpdate } from '../../slices/userSlice';

const SettingInfo = () => {

  const db = getDatabase()
  const auth = getAuth()
  const storage = getStorage()

  const dispatch = useDispatch()
  const data = useSelector((selector) => selector.userInfo?.value?.user)

  // ================= NAME =================
  const [showName, setShowName] = useState(false)
  const [newName, setNewName] = useState(data?.displayName || "")

  const handleEditName = async () => {
    if (!newName.trim()) return alert("Name empty হতে পারবে না")

    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: newName,
        })

        await update(ref(db, 'users/' + data?.uid), {
          username: newName,
        })

        dispatch(userNameUpdate(newName))
        setShowName(false)
      }
    } catch (err) {
      console.log(err)
    }
  }

  // ================= STATUS =================
  const [showStatus, setShowStatus] = useState(false)
  const [newStatus, setNewStatus] = useState(data?.status || "")

  const handleEditStatus = async () => {
    if (!newStatus.trim()) return alert("Status empty হতে পারবে না")

    try {
      if (auth.currentUser) {
        await set(ref(db, 'users/' + data?.uid + "/status"), newStatus)
        dispatch(userStatusUpdate(newStatus))
        setShowStatus(false)
      }
    } catch (err) {
      console.log(err)
    }
  }

  // ================= PROFILE PHOTO =================
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [imageFile, setImageFile] = useState(null)

  const handleImageUpload = async () => {
    if (!imageFile) return alert("একটা ছবি সিলেক্ট করো")

    try {
      const imageRef = sRef(storage, `profileImages/${data?.uid}`)

      await uploadBytes(imageRef, imageFile)

      const downloadURL = await getDownloadURL(imageRef)

      await update(ref(db, 'users/' + data?.uid), {
        photoURL: downloadURL,
      })

      await updateProfile(auth.currentUser, {
        photoURL: downloadURL,
      })

      setShowImageUpload(false)
      setImageFile(null)

      alert("Profile photo updated successfully!")
    } catch (err) {
      console.log(err)
    }
  }

  // ================= UI =================
  return (
    <div className='font-primary shadow p-5 mt-5 w-[700px] bg-pink-300 rounded-2xl'>
      <h2 className='text-3xl font-bold'>Profile Settings</h2>

      {/* Profile Info */}
      <div className='flex items-center gap-x-5 mt-20 border-b py-5'>
        <img
          className='w-[100px] h-[100px] rounded-full object-cover'
          src={data?.photoURL || profile}
          alt=""
        />
        <div>
          <p className='text-2xl font-bold mb-2'>
            {data?.displayName}
          </p>
          <p>{data?.status || "Stay home stay safe"}</p>
        </div>
      </div>

      <div className='my-10'>

        {/* ===== Edit Name ===== */}
        <div className='flex items-center'>
          <RiEdit2Fill className='text-[25px]' />
          <p
            onClick={() => setShowName(!showName)}
            className='text-lg font-semibold ml-[35px] cursor-pointer'
          >
            Edit Profile Name
          </p>
        </div>

        {
          showName &&
          <div className='mt-3'>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className='border w-[300px] p-2'
              placeholder='Edit name'
            />
            <button
              onClick={handleEditName}
              className='bg-black text-white px-3 py-2 rounded ml-4'
            >
              Submit
            </button>
          </div>
        }

        {/* ===== Edit Status ===== */}
        <div className='flex items-center mt-8'>
          <AiFillMessage className='text-[25px]' />
          <p
            onClick={() => setShowStatus(!showStatus)}
            className='text-lg font-semibold ml-[35px] cursor-pointer'
          >
            Edit Profile Status Info
          </p>
        </div>

        {
          showStatus &&
          <div className='mt-3'>
            <input
              type="text"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className='border w-[300px] p-2'
              placeholder='Edit status'
            />
            <button
              onClick={handleEditStatus}
              className='bg-black text-white px-3 py-2 rounded ml-4'
            >
              Submit
            </button>
          </div>
        }

        {/* ===== Edit Photo ===== */}
        <div className='flex items-center mt-8'>
          <RiImageAddFill className='text-[25px]' />
          <p
            onClick={() => setShowImageUpload(!showImageUpload)}
            className='text-lg font-semibold ml-[35px] cursor-pointer'
          >
            Edit Profile Photo
          </p>
        </div>

        {
          showImageUpload &&
          <div className='mt-3'>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
            <button
              onClick={handleImageUpload}
              className='bg-black text-white px-3 py-2 rounded ml-4'
            >
              Upload
            </button>
          </div>
        }

      </div>
    </div>
  )
}

export default SettingInfo
