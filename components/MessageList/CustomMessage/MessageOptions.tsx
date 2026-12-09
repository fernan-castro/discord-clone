import { JSX } from "react";
// import icons from hero icons from icons.tsx, it would be sum like arrowuturnleft, emoji and thread
export default function MessageOptions():JSX.Element {
    return (
        <div className='absolute flex items-center -top-4 right-2 rounded-md bg-gray-50 border-2'>
            <button className='p-1 transition-colors duration-200 ease-in-out hover:bg-gray-200'>

            </button>
            <button className='p-1 transition-colors duration-200 ease-in-out hover:bg-gray-200'>
                
            </button>
            <button className='p-1 transition-colors duration-200 ease-in-out hover:bg-gray-200'>
                
            </button>
        </div>
    )
}