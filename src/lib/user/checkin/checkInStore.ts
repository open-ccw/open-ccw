import { writable } from 'svelte/store';
import { communityWeb } from '#lib/api.ts';

/** 今日是否已签到，供头部红点与签到页共用 */
export const checkedInToday = writable(true);

/**
 * 拉取今日签到记录并同步共享状态。
 * @returns 今日签到状态与奖励金币数
 */
export async function fetchTodayCheckIn(): Promise<{ isCheckIn: boolean; bucks: number }> {
  const { checkInRecordResps, todayIndex } = await communityWeb.getCheckInRecords();
  const today = checkInRecordResps[todayIndex];
  checkedInToday.set(today.isCheckIn);
  return { isCheckIn: today.isCheckIn, bucks: today.bucks };
}
