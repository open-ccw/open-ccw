/** IP 定位接口响应 */
export interface LocateRes {
  ret: number;
  data: {
    ip: string;
    country: string;
    country_code: string;
    prov: string;
    city: string;
    city_code: string;
    city_short_code: string;
    area: string;
    post_code: string;
    area_code: string;
    isp: string;
    lng: string;
    lat: string;
    long_ip: 0;
    big_area: string;
  };
  qt: 0;
}

export type Session = {
  ip: string;
  currentDevice: boolean;
  device: string;
  createdAt: number;
  browser: string;
  id: number;
  area: {
    city: string;
    country: string;
    ip: string;
    province: string;
  };
  extra: string;
};
