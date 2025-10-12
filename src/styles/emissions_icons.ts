import dynamic from "next/dynamic";

export const emissionsIcons: Record<string, any> = {
  default: dynamic(() => import('@/icons/emissions/leaf.svg')),
  Food: dynamic(() => import('@/icons/emissions/food/utensils.svg')),
  Appliance: dynamic(() => import('@/icons/emissions/appliance/zap.svg')),
  Travel: dynamic(() => import('@/icons/emissions/travel/car.svg')),
};
