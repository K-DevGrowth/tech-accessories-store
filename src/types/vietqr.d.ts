declare module "vietqr" {
  export interface VietQRPayloadInput {
    bank: string;
    accountName: string;
    accountNumber: string;
    amount: string;
    memo: string;
    template?: string;
    media?: "png" | "jpg" | "svg";
  }

  export interface VietQRPayloadResult {
    data: {
      code: string;
      desc: string;
      data: {
        acqId: string;
        accountName: string;
        qrCode: string;
        qrDataURL: string | null;
      };
    };
  }

  export class VietQR {
    genQRCodeBase64(
      input: VietQRPayloadInput,
    ): Promise<VietQRPayloadResult | Error>;
  }
}
