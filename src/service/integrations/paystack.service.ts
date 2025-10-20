import axios from 'axios';

const headers = {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET}`,
    "Content-Type": "application/json"
}

interface NewTransactionInput {
    email: string
    amount: number
    reference: string
    callbackUrl: string
}

export const initiateTransaction = async (input: NewTransactionInput) => {
    try {
        const payload = {
            email: input.email,
            amount: input.amount * 100,
            channels: ["card", "bank", "apple_pay", "ussd", "qr", "bank_transfer"],
            callback_url: input.callbackUrl,
            metadata: JSON.stringify({
                elevanaRef: input.reference
            })
        }
    
        const response = await axios.post(`${process.env.PAYSTACK_BASE_URL}/transaction/initialize`, payload, { headers })
        // console.log('paystack transaction init response: ', response)
        return {
            error: false,
            errorType: '',
            data: response.data
        }
    } catch (error: any) {
        console.log(error)
        return {
            error: true,
            errorType: 'error',
            data: error.message || error
        }
    }
}

interface VerifyTransactionInput {
    reference: string
}

export const verifyTransaction = async (input: VerifyTransactionInput): Promise<{
    error: boolean,
    errorType: string,
    data: any
}> => {
    try {
        console.log(input)
        const response = await axios.get(`${process.env.PAYSTACK_BASE_URL}/transaction/verify/${input.reference}`, { headers })
        console.log('paystack transaction verification response: ', response.data)
        return {
            error: false,
            errorType: '',
            data: response.data
        }
    } catch (error: any) {
        console.log(error.response)
        return {
            error: true,
            errorType: 'error',
            data: error.message || error
        }
    }
} 

interface ChargeAuthorizationInput {
    authorizationCode: string;
    email: string;
    amount: number;
}

export const chargeAuthorization = async (input: ChargeAuthorizationInput) => {
    try {
        const payload = {
            authorization_code: input.authorizationCode, 
            email: input.email, 
            amount: input.amount
        }
    
        const response = await axios.post(`${process.env.PAYSTACK_BASE_URL}/transaction/charge_authorization`, payload, { headers })
        return response
    } catch (error: any) {
        console.log(error)
        throw new Error(error);
    }
}