// server/src/orders/dto/create-order.dto.ts

// Usaremos estas clases para validar los datos que llegan del frontend.
// Necesitarás instalar class-validator y class-transformer:
// npm install class-validator class-transformer

import { Type } from 'class-transformer';
import { IsString, IsEmail, IsNotEmpty, IsObject, ValidateNested } from 'class-validator';

class ShippingAddressDto {
  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  department: string;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @IsEmail()
  customerEmail: string;

  @IsString()
  @IsNotEmpty()
  customerPhone: string;

  @IsObject()
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress: ShippingAddressDto;
}