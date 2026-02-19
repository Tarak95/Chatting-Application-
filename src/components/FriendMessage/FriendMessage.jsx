import React, { useEffect, useState } from 'react';
import { HiOutlineDotsVertical } from "react-icons/hi";
import raghav from "../../assets/raghav.png";
import { getDatabase, onValue, ref } from 'firebase/database';
import { useDispatch, useSelector } from 'react-redux';
import { activeInfo } from '../../slices/activeSlice';

const FriendMessage = () => {
    const db = getDatabase();
    const dispatch = useDispatch();

    const data = useSelector((selector) => selector.userInfo?.value?.user);
    const activeData = useSelector((state) => state?.activeChatInfo?.value);

    const [friendList, setFriendList] = useState([]);

    useEffect(() => {
        if (!data?.uid) return;
        const friendRef = ref(db, "friend");
        const unsubscribe = onValue(friendRef, (snapshot) => {
            const arr = [];
            snapshot.forEach((item) => {
                const val = item.val();
                if (data.uid === val.receiverId || data.uid === val.senderId) {
                    arr.push({ ...val, blockId: item.key });
                }
            });
            setFriendList(arr);
        });
        return () => unsubscribe();
    }, [db, data?.uid]);

    useEffect(() => {
        if (activeData) localStorage.setItem("activeChatInfo", JSON.stringify(activeData));
    }, [activeData]);

    const handleMessage = (item) => {
        if (!data || !item) return;

        if (data.uid === item.senderId) {
            dispatch(activeInfo({ name: item.receiverName, id: item.receiverId }));
        } else {
            dispatch(activeInfo({ name: item.senderName, id: item.senderId }));
        }
    };

    return (
        <div className='shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-[20px] pt-[13px] pb-[21px] pl-[20px] pr-[22px] bg-green-500'>
            <div className='flex justify-between items-center'>
                <h1 className='font-primary font-semibold text-[20px]'>Friends</h1>
                <HiOutlineDotsVertical className='text-xl' />
            </div>
            <div className='px-[10px] h-[390px] overflow-y-scroll'>
                {friendList.map((item) => (
                    <div key={item.blockId} className='flex justify-between items-center mt-[17px] border-b pb-[13px] border-black/25'>
                        <div className='flex items-center'>
                            <img src={raghav} alt="friend" className='w-[50px] h-[50px] rounded-full' />
                            <div className='ml-[14px]'>
                                <h3 className='font-semibold font-primary text-[18px]'>
                                    {data?.uid === item.receiverId ? item.senderName : item.receiverName}
                                </h3>
                                <p className='font-primary font-medium text-[14px] text-[#4D4D4D]/75'>
                                    Dinner?
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => handleMessage(item)} 
                            className='font-primary font-semibold text-[20px] bg-[#1E1E1E] text-white px-[22px] py-[2px] rounded-[5px]'>
                            Message
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FriendMessage;
