// server/src/orders/orders.controller.ts

import { Controller, Post, Body, ValidationPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('create-payment-link')
  async createPaymentLink(@Body(new ValidationPipe()) orderData: CreateOrderDto) {
    console.log('➡️  Recibida petición para PAGO EN LÍNEA:', orderData);
    return this.ordersService.processOnlineOrder(orderData);
  }

  @Post('create-cash-order')
  async createCashOrder(@Body(new ValidationPipe()) orderData: CreateOrderDto) {
    console.log('➡️  Recibida petición para PAGO CONTRA ENTREGA:', orderData);
    return this.ordersService.processCashOrder(orderData);
  }

  /**
   * NUEVO ENDPOINT: Recibe las notificaciones (eventos) desde Wompi.
   */
  @Post('webhook')
  @HttpCode(HttpStatus.OK) // Respondemos con 200 OK para confirmar la recepción
  async handleWompiWebhook(@Body() eventData: any) {
    console.log('🔔 Webhook de Wompi recibido!');
    return this.ordersService.handleWompiWebhook(eventData);
  }
}
