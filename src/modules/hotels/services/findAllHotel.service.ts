import { Inject, Injectable } from '@nestjs/common';
import { HOTEL_REPOSITORY_TOKEN } from '../../../shared/utils/repositoriesTokens';
import type { IHotelRepository } from '../domain/repositories/IHotel.repositories';
import { InjectRedis } from '@nestjs-modules/ioredis';
import { Redis } from 'ioredis';
import { REDIS_HOTEL_KEY } from '../../../shared/utils/redisKey';
/* import { Hotel } from 'generated/prisma/client'; */

const getRedisCacheKey = (page: number, limit: number) => {
  return `${REDIS_HOTEL_KEY}-page-${page}-limit-${limit}`;
};

@Injectable()
export class FindAllHotelService {
  constructor(
    @Inject(HOTEL_REPOSITORY_TOKEN)
    private readonly hotelRepositories: IHotelRepository,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  async execute(page: number = 0, limit: number = 10) {
    page = Math.max(0, page);
    limit = Math.max(1, limit);

    const offSet = page * limit;

    const redisCacheKey = getRedisCacheKey(page, limit);
    const dataRedis = await this.redis.get(redisCacheKey);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    let data = JSON.parse(dataRedis ?? 'null');

    if (!data) {
      data = await this.hotelRepositories.findHotels(offSet, limit);
      /* data = data.map((hotel: Hotel) => {
        if (hotel.image) {
          hotel.image = `${process.env.APP_API_URL}/hotel-image/${hotel.image}`;
        }
      }); */
      await this.redis.set(redisCacheKey, JSON.stringify(data));
    }

    const total = await this.hotelRepositories.countHotels();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    return { total, page, per_page: limit, data };
  }
}
