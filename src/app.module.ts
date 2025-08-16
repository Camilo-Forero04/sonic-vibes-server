// src/app.module.ts

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // <-- 1. IMPORTA EL MÓDULO
import { OrdersModule } from './orders/orders.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    // 2. AÑADE ESTA LÍNEA (es buena práctica ponerlo primero)
    ConfigModule.forRoot({
      isGlobal: true, // Esto hace que las variables estén disponibles en toda la app
    }),

    OrdersModule,
    PrismaModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}