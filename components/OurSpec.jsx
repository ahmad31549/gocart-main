import React from 'react'
import Title from './Title'
import { ourSpecsData } from '@/assets/assets'
import { Truck, Shield, Headphones, RotateCcw, Award, Tag } from 'lucide-react'

// Icon mapping
const iconMap = {
    Truck,
    Shield,
    Headphones,
    RotateCcw,
    Award,
    Tag
}

const OurSpecs = () => {

    return (
        <div className='px-4 sm:px-6 my-10 sm:my-16 lg:my-20 max-w-6xl mx-auto'>
            <Title visibleButton={false} title='Our Specifications' description="We offer top-tier service and convenience to ensure your shopping experience is smooth, secure and completely hassle-free." />

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 gap-y-6 sm:gap-y-8 lg:gap-y-10 mt-6 sm:mt-10 lg:mt-16'>
                {
                    ourSpecsData && ourSpecsData
                        .filter(spec => ['Fast Delivery', '24/7 Support', 'Easy Returns'].includes(spec.title))
                        .map((spec, index) => {
                        const IconComponent = iconMap[spec.iconName] || Truck
                        return (
                            <div className='relative h-44 px-8 flex flex-col items-center justify-center w-full text-center border rounded-lg group' style={{ backgroundColor: spec.accent + '10', borderColor: spec.accent + '30' }} key={index}>
                                <h3 className='text-slate-800 font-medium'>{spec.title}</h3>
                                <p className='text-sm text-slate-600 mt-3'>{spec.description}</p>
                                <div className='absolute -top-5 text-white size-10 flex items-center justify-center rounded-md group-hover:scale-105 transition' style={{ backgroundColor: spec.accent }}>
                                    <IconComponent size={20} />
                                </div>
                            </div>
                        )
                    })
                }
            </div>

        </div>
    )
}

export default OurSpecs