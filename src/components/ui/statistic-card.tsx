import React from 'react';
import OrderCartIcon from '/svg/OrderCartIcon.svg';
import OrderApproveIcon from '/svg/OrderApproveIcon.svg';
import OrderPendingIcon from '/svg/OrderPendingIcon.svg';

const StatisticCard = () => {
    const stats = [
        {
            title: 'Total Orders',
            count: 0,
            Icon: OrderCartIcon,
        },
        {
            title: 'Approved Orders',
            count: 0,
            Icon: OrderApproveIcon,
        },
        {
            title: 'Pending Orders',
            count: 0,
            Icon: OrderPendingIcon,
        },
    ];

    return (
        <div className="flex items-center gap-4 my-5">
            {stats.map((stat, index) => (
                <div key={index} className="flex items-center justify-between bg-white rounded-lg shadow p-5 w-full ">
                    <div>
                        <h3 className="text-gray-700 font-medium">{stat.title}</h3>
                        <p className="text-xl font-bold">{stat.count}</p>
                    </div>
                    <div className={`flex items-center justify-center w-10 h-10  rounded-full`}>
                        <stat.Icon className="w-10 h-10 text-gray-500" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatisticCard;
