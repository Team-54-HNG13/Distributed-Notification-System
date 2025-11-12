

import { ApiProperty } from '@nestjs/swagger';

export class PaginationMeta {
  @ApiProperty() total: number;
  @ApiProperty() limit: number;
  @ApiProperty() page: number;
  @ApiProperty() total_pages: number;
  @ApiProperty() has_next: boolean;
  @ApiProperty() has_previous: boolean;
}

export class ResponseDto<T> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ description: 'Returned data object', required: false })
  data?: T;

  @ApiProperty({ example: null, required: false })
  error?: string;

  @ApiProperty({ example: 'Operation successful' })
  message: string;

  @ApiProperty({ type: PaginationMeta, required: false })
  meta?: PaginationMeta;
}
