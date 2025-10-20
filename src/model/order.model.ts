// const orderItem = {
//     itemName: "",
//     sku: "",
//     quantity: "",
//     price: ""
// }

// const order = {
//     orderAlias: "",
//     orderItems: [],
//     total: "",
//     createdBy: userDetails()._id
// }

import mongoose from 'mongoose';
import { UserDocument } from "./user.model";
import { ItemVariantDocument } from './item-variant.model';
import { StoreDocument } from './store.model';
import { MenuDocument } from './menu.model';
import { ItemDocument } from './item.model';
import { CartDocument } from './cart.model';

export interface OrderItem {
    item: ItemVariantDocument['_id']
    parentItem: ItemDocument['_id']
    quantity: number
    price: number
}

export interface OrderDocument extends mongoose.Document {
    createdBy?: UserDocument['_id'];
    store: StoreDocument['_id'];
    cart?: CartDocument['_id'];
    alias: string;
    source: string;
    items: OrderItem[];
    status: string;
    statusHistory?: {
        status?: string,
        timeStamp?: Date
        note?: string
    }[]
    processingTime?: number
    total: number;
    vat: number;
    sourceMenu: MenuDocument['_id']
    paymentStatus: string;
    orderBy?: {
        name: string
        email: string
        phone: string
    }
    paymentMethod?: string
    deliveryType?: string
    PickupOutlet?: string
    deliveryAddress?: {
        address: string
        city: string
        state: string
        description: string
    }
    createdAt?: Date;
    updatedAt?: Date;
}

const OrderSchema = new mongoose.Schema(
    {
        createdBy: {
            type: mongoose.Schema.Types.ObjectId, ref: 'User'
        },
        alias: {
            type: String,
            required: true
        },
        cart: {
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Cart'
        },
        source: {
            type: String,
            enum: ['ONLINE', 'ONSITE'],
            default: 'ONSITE'
        },
        sourceMenu: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Menu',
            required: true
        },
        store: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store',
            required: true
        },
        items: [
            {
                item: {
                    type: mongoose.Schema.Types.ObjectId, 
                    ref: 'ItemVariant',
                    required: true
                },
                parentItem: {
                    type: mongoose.Schema.Types.ObjectId, 
                    ref: 'Item',
                },
                displayName: {
                    type: String,
                    required: true
                },
                quantity: {
                    type: Number,
                    required: true
                },
                price: { 
                    type: Number,
                    required: true
                }
            }
        ],
        total: {
            type: Number,
            required: true,
            default: 0
        },
        vat: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'PREPARING_ORDER', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
            default: 'IN_PROGRESS',
            required: true
        },
        statusHistory: [
            {
                status: {
                    type: String,
                    enum: ['IN_PROGRESS', 'COMPLETED', 'PREPARING_ORDER', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
                    default: 'IN_PROGRESS',
                },
                note: {
                    type: String,
                },
                timeStamp: {
                    type: Date,
                }
            }
        ],
        processingTime: {
            type: Number // time in minutes between the statuses IN_PROGRESS and COMPLETED
        },
        paymentStatus: {
            type: String,
            enum: ['UNPAID', 'PART_PAID', 'PAID'],
            default: 'UNPAID',
            required: true
        },
        orderBy: {
            name: {
                type: String,
            },
            email: {
                type: String
            },
            phone: {
                type: String
            }
        },
        paymentMethod: {
            type: String,
            enum: ['CASH_ON_DELIVERY', 'POS_ON_DELIVERY', 'CASH', 'ONLINE'],
        },
        deliveryType: {
            type: String,
            enum: ['DOORSTEP', 'PICKUP'],
        },
        pickupOutlet: {
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'Store',
        },
        deliveryAddress: {
            address: {
                type: String,
            },
            city: {
                type: String
            },
            state: {
                type: String
            },
            description: {
                type: String
            },
        }

    },
    { timestamps: true }
);

const Order = mongoose.model<OrderDocument>('Order', OrderSchema);

export default Order;