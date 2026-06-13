import { NextResponse } from 'next/server';
import { assertAdmin } from '@/lib/adminAuth';
import { updateSystemStatus, addUpdateLog, clearUpdateLogs } from '@/lib/systemStatus';

export async function POST(req: Request) {
  try {
    const secret = req.headers.get('x-update-secret');
    const isCI = Boolean(secret) && secret === process.env.UPDATE_SECRET;

    if (!isCI) {
      const unauthorized = await assertAdmin();
      if (unauthorized) {
        return unauthorized;
      }
    }

    const body = await req.json();
    const { 
      isUpdating, 
      progress, 
      estimatedTime, 
      message, 
      log, 
      logType,
      clearLogs 
    } = body;

    if (clearLogs) {
      await clearUpdateLogs();
    }

    const updatedStatus = await updateSystemStatus({
      isUpdating,
      progress,
      estimatedTime,
      message
    });

    if (log) {
      await addUpdateLog(log, logType || 'info');
    }

    return NextResponse.json(updatedStatus);
  } catch (error) {
    console.error('[SYSTEM_STATUS_ADMIN_POST]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
