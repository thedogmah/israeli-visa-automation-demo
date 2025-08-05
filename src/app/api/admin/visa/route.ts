import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import VisaApplication from '@/models/VisaApplication';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const applications = await VisaApplication.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Admin visa fetch error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    await connectToDatabase();
    await VisaApplication.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin visa delete error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, status } = await req.json();
    if (!id || !status) return NextResponse.json({ error: 'Missing id or status' }, { status: 400 });
    await connectToDatabase();
    await VisaApplication.findByIdAndUpdate(id, { applicationStatus: status });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin visa update error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}