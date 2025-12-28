import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import FormData from 'form-data';
import { AxiosError } from 'axios';

@Injectable()
export class AppService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async analyzePlantDisease(file: Express.Multer.File) {
    const baseUrl = this.configService.get<string>('AI_SERVICE_URL');
    const targetUrl = `${baseUrl}/analyze`;

    // 1. Bungkus file ke FormData
    const formData = new FormData();
    formData.append('file', file.buffer, file.originalname);

    try {
      console.log(`Mengirim gambar ke: ${targetUrl}`);

      // 2. Kirim Request (TANPA Secret Header)
      const response = await lastValueFrom(
        this.httpService.post(targetUrl, formData, {
          headers: {
            ...formData.getHeaders(), // Header wajib agar Python tahu ini multipart/form-data
          },
        }),
      );

      // 3. Sukses
      return {
        success: true,
        data: response.data as unknown,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      console.error('Gagal hit API Python:', axiosError.message);
      // Cek jika ada respon error dari Python (misal 400/500)
      if (axiosError.response) {
        console.error('Detail Error Python:', axiosError.response.data);
      }

      throw new HttpException(
        axiosError.response?.data || 'Gagal menghubungi layanan AI',
        axiosError.response?.status || HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
