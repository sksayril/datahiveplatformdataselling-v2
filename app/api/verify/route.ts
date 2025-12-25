import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userData,
    } = await req.json();

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'gOy6O1a5IUWCI8Yt2Bo0OvXb')
          .update(body.toString())
          .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Payment is valid
      await User.create({
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        amount: userData.amount,
        status: 'completed',
      });

      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Verification error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

