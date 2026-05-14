export interface ErrorResponse {
  codError: string;
  descError: string;
}

export interface DeviceInfo {
  ip: string;
  device: string;
  mac: string;
}

export interface ContextResponse {
  idTx: string;
  codStateTx: string;
  dateTx: string;

}

export interface SuccessResponse {
  contextResponse: ContextResponse;
  data: any;
}