export interface MemberRequest {
    uuid: string;
    idBell: string | null;
    deviceInfo: DeviceInfo;
}

export interface DeviceInfo {
  ip: string;
  device: string;
  mac: string;
}

export interface MemberResponse {
    token: string;
    members:[];
}