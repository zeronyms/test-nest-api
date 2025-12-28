import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';

@Controller('plants')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('scan')
  @UseInterceptors(FileInterceptor('file'))
  async scanPlant(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // Batas 5MB
          // new FileTypeValidator({ fileType: '.(png|jpeg|jpg)' }), // (Opsional) Cek tipe file
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.appService.analyzePlantDisease(file);
  }
}
