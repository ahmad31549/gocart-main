import React from 'react'
import Title from './Title'

const Newsletter = () => {
    return (
        <div className='flex flex-col items-center mx-4 my-20 sm:my-36'>
            <Title title="Join Newsletter" description="Subscribe to get exclusive deals, new arrivals, and insider updates delivered straight to your inbox every week." visibleButton={false} />
            <div className='flex bg-slate-100 text-sm p-1 rounded-full w-full max-w-xl my-6 sm:my-10 border-2 border-white ring ring-slate-200'>
                <input className='flex-1 pl-3 sm:pl-5 outline-none bg-transparent text-sm' type="text" placeholder='Enter your email address' suppressHydrationWarning />
                <button className='font-medium bg-green-500 text-white px-4 sm:px-7 py-2 sm:py-3 rounded-full hover:scale-103 active:scale-95 transition whitespace-nowrap text-xs sm:text-sm'>Get Updates</button>
            </div>
        </div>
    )
}

export default Newsletter