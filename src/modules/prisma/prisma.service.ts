import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL,
        ssl: {
          ca: readFileSync(join(process.cwd(), 'ca.pem'), 'utf-8'),
          rejectUnauthorized: true,
        },
      }),
    });
  }
  async onModuleInit() {
    await this.$connect();
  }

  async onApplicationShutdown() {
    await this.$disconnect();
  }
}
