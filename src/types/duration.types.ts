export interface TimeHM {
  hours: number;
  minutes: number;
}

export type convertMinutesFn = (minutes: number) => TimeHM;