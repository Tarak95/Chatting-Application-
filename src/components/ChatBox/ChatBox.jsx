import React, { useEffect, useState, useRef } from 'react';
import { HiOutlineDotsVertical } from "react-icons/hi";
import { TbTriangleFilled } from "react-icons/tb";
import { MdOutlineEmojiEmotions } from "react-icons/md";
import { CiCamera } from "react-icons/ci";
import { FaTelegramPlane } from "react-icons/fa";

import { useSelector } from 'react-redux';
import { getDatabase, onValue, push, ref, set } from 'firebase/database';
import moment from "moment";
import EmojiPicker from 'emoji-picker-react';

import raghav from "../../assets/raghav.png";

const ChatBox = () => {
    const db = getDatabase();
    const data = useSelector((selector) => selector.userInfo?.value?.user);
    const activeData = useSelector((state) => state.activeChatInfo?.value);

    const [msg, setMsg] = useState("");
    const [msgList, setMsgList] = useState([]);
    const [showEmoji, setShowEmoji] = useState(false);

    const scrollRef = useRef();
    const emojiContainerRef = useRef();

    // Fetch messages
    useEffect(() => {
        if (!activeData?.id || !data?.uid) return;
        const messageRef = ref(db, "msg");
        const unsubscribe = onValue(messageRef, (snapshot) => {
            const arr = [];
            snapshot.forEach((item) => {
                const val = item.val();
                if (
                    (data.uid === val.senderId && activeData.id === val.receiverId) ||
                    (data.uid === val.receiverId && activeData.id === val.senderId)
                ) {
                    arr.push(val);
                }
            });
            setMsgList(arr);
        });

        return () => unsubscribe();
    }, [activeData?.id, data?.uid, db]);

    // Auto scroll to bottom on new message
    useEffect(() => {
        if (scrollRef.current && !showEmoji) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [msgList, showEmoji]);

    // Send message
    const handleMsg = () => {
        if (!msg.trim() || !activeData?.id || !data?.uid) return;

        const messagesRef = ref(db, "msg");
        const newMsgRef = push(messagesRef);

        set(newMsgRef, {
            senderId: data.uid,
            senderName: data.displayName,
            receiverId: activeData.id,
            receiverName: activeData.name,
            message: msg,
            date: moment().format()
        }).then(() => {
            setMsg("");
        }).catch((err) => console.error("Error sending message:", err));
    };

    const handleEmoji = (emoji) => setMsg(prev => prev + emoji.emoji);

    if (!activeData) {
        return (
            <div className='flex items-center justify-center h-full font-primary'>
                <h2>Select a user to start chatting</h2>
            </div>
        );
    }

    return (
        <div className='shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] font-primary px-[50px] py-[25px] rounded-[20px] bg-pink-700 relative'>
            {/* Header */}
            <div className='flex justify-between items-center border-b border-black/25 pb-[30px]'>
                <div className='flex items-center gap-x-[33px]'>
                    <img src={raghav} alt="Profile" />
                    <div>
                        <h2 className='font-semibold text-[24px]'>{activeData.name}</h2>
                        <p>Online</p>
                    </div>
                </div>
                <HiOutlineDotsVertical className='text-2xl' />
            </div>

            {/* Messages */}
            <div ref={scrollRef} className='py-[20px] border-b border-black/25 overflow-y-scroll max-h-[400px] relative'>
                {msgList.map((item, idx) => (
                    <div key={idx} className={`my-2 ${data.uid === item.senderId ? "text-end" : ""}`}>
                        <div className='relative inline-block'>
                            <p className={`${data.uid === item.senderId ? "bg-[#1E1E1E] text-white" : "bg-[#F1F1F1]"} py-[13px] px-[52px] font-medium rounded-[10px]`}>
                                {item.message}
                            </p>
                            <div className={`absolute bottom-[-3px] ${data.uid === item.senderId ? "right-[-10px]" : "left-[-10px]"}`}>
                                <TbTriangleFilled className={`${data.uid === item.senderId ? "text-[#1E1E1E]" : "text-[#F1F1F1]"} text-2xl`} />
                            </div>
                        </div>
                        <p className='text-[12px] font-medium text-gray-400 mt-2'>
                            {moment(item.date).fromNow()}
                        </p>
                    </div>
                ))}

                {/* Emoji picker */}
                {showEmoji && (
                    <div ref={emojiContainerRef} className='absolute bottom-[70px] left-0 z-50'>
                        <EmojiPicker onEmojiClick={handleEmoji} />
                    </div>
                )}
            </div>

            {/* Input */}
            <div className='flex space-x-3 mt-[10px] items-center'>
                <div className='relative w-full'>
                    <input
                        value={msg}
                        onChange={(e) => setMsg(e.target.value)}
                        type="text"
                        placeholder='Message'
                        onKeyDown={(e) => e.key === "Enter" && handleMsg()}
                        className='w-full pr-[200px] pl-[10px] bg-[#F1F1F1] py-[13px] rounded-[10px]'
                    />
                    <div className='flex absolute top-[15px] right-[12px] space-x-[13px]'>
                        <MdOutlineEmojiEmotions onClick={() => setShowEmoji(prev => !prev)} className='text-[20px] text-[#707070] cursor-pointer' />
                        <CiCamera className='text-[20px] cursor-pointer' />
                    </div>
                </div>
                <div onClick={handleMsg} className='bg-[#1E1E1E] p-[15px] rounded-[10px] cursor-pointer'>
                    <FaTelegramPlane className='text-white' />
                </div>
            </div>
        </div>
    );
};

export default ChatBox;
