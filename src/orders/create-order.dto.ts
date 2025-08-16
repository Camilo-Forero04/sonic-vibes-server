// server/src/orders/dto/create-order.dto.ts

// Usamos class-validator para asegurarnos de que los datos son correctos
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
  
  @IsString()
  @IsNotEmpty()
  paymentMethod: 'ONLINE' | 'CASH';

  @IsObject()
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress: ShippingAddressDto;
}