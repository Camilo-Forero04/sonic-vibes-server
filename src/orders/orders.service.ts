// server/src/orders/orders.service.ts

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async processCashOrder(orderData: CreateOrderDto) {
    const { customerName, customerEmail, customerPhone, shippingAddress } = orderData;
    const totalInCents = 30000 * 100;

    const order = await this.prisma.order.create({
      data: {
        totalInCents,
        status: 'CASH_PENDING',
        paymentMethod: 'CASH',
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: shippingAddress.address,
        shippingCity: shippingAddress.city,
        shippingDept: shippingAddress.department,
      },
    });

    console.log('✅ Orden contra entrega creada en la BD:', order.id);
    return { success: true, message: 'Orden creada exitosamente.', orderId: order.id };
  }

  async processOnlineOrder(orderData: CreateOrderDto) {
    const { customerName, customerEmail, customerPhone, shippingAddress } = orderData;
    const totalInCents = 30000 * 100;

    const order = await this.prisma.order.create({
      data: {
        totalInCents,
        status: 'PENDING',
        paymentMethod: 'ONLINE',
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: shippingAddress.address,
        shippingCity: shippingAddress.city,
        shippingDept: shippingAddress.department,
      },
    });

    console.log('✅ Orden online creada en la BD:', order.id);

    const wompiApiKey = process.env.WOMPI_PRIVATE_KEY;
    if (!wompiApiKey) {
      throw new HttpException('Configuración de Wompi incompleta', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    try {
      const response = await axios.post(
        'https://sandbox.wompi.co/v1/transactions', // Usamos el endpoint de transacciones para más control
        {
          amount_in_cents: totalInCents,
          currency: 'COP',
          customer_email: customerEmail,
          reference: order.id, // <-- CORRECCIÓN CRÍTICA: Usamos nuestro ID de orden como referencia
          payment_method: {
            type: 'CARD' // Esto puede ser ajustado o extendido
          },
          redirect_url: `http://localhost:3000/order-success?orderId=${order.id}`,
          customer_data: {
            full_name: customerName,
            phone_number: customerPhone,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${wompiApiKey}`,
          },
        },
      );
      
      // Wompi devuelve un ID de transacción que usaremos para construir el link de pago
      const transactionId = response.data.data.id;
      const paymentLinkUrl = `https://checkout.wompi.co/p/${transactionId}`;

      console.log('✅ Link de pago de Wompi creado:', paymentLinkUrl);
      return { url: paymentLinkUrl };

    } catch (error) {
      console.error('❌ Error creando la transacción en Wompi:', error.response?.data || error.message);
      throw new HttpException('No se pudo crear el link de pago.', HttpStatus.BAD_GATEWAY);
    }
  }

  /**
   * NUEVA FUNCIÓN: Maneja los eventos recibidos desde el webhook de Wompi.
   */
  async handleWompiWebhook(eventData: any) {
    const eventsSecret = process.env.WOMPI_EVENTS_SECRET;
    if (!eventsSecret) {
      console.error('❌ Error: El secreto de eventos de Wompi no está configurado.');
      throw new HttpException('Configuración del servidor incompleta', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 1. Verificar la firma del evento para seguridad
    const receivedChecksum = eventData.signature.checksum;
    const properties = eventData.signature.properties;
    
    let concatenatedValues = '';
    for (const prop of properties) {
        const keys = prop.split('.');
        let value = eventData.data;
        for (const key of keys) { value = value[key]; }
        concatenatedValues += value;
    }

    const stringToHash = concatenatedValues + eventsSecret;
    const calculatedChecksum = crypto.createHash('sha256').update(stringToHash).digest('hex');

    if (calculatedChecksum !== receivedChecksum) {
        console.error('❌ Firma de Webhook inválida. Petición rechazada.');
        throw new HttpException('Firma inválida', HttpStatus.FORBIDDEN);
    }

    // 2. Si la firma es válida, procesar el evento
    const transaction = eventData.data.transaction;

    if (transaction.status === 'APPROVED') {
      const order = await this.prisma.order.findUnique({
        where: { id: transaction.reference },
      });

      if (order && order.status !== 'PAID') {
        await this.prisma.order.update({
          where: { id: order.id },
          data: {
            status: 'PAID',
            wompiTransactionId: transaction.id,
          },
        });
        console.log(`✅ Orden ${order.id} actualizada a PAID.`);
      }
    }

    return { received: true };
  }
}
