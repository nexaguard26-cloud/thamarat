import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  async findAll(options?: { assetType?: string; status?: string }) {
    const queryBuilder = this.assetRepository.createQueryBuilder('asset');

    if (options?.assetType) {
      queryBuilder.andWhere('asset.asset_type = :assetType', { assetType: options.assetType });
    }
    if (options?.status) {
      queryBuilder.andWhere('asset.status = :status', { status: options.status });
    }

    return queryBuilder.orderBy('asset.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id } });
    if (!asset) {
      throw new NotFoundException(`Asset with ID ${id} not found`);
    }
    return asset;
  }

  async create(data: Partial<Asset>): Promise<Asset> {
    const lastAsset = await this.assetRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const assetSeq = lastAsset.length > 0
      ? parseInt(lastAsset[0].asset_number.split('-').pop() || '0') + 1
      : 1;
    const assetNumber = `AST-${new Date().getFullYear()}-${String(assetSeq).padStart(4, '0')}`;

    const asset = this.assetRepository.create({
      ...data,
      asset_number: assetNumber,
      current_value: data.purchase_cost || 0,
    });
    return this.assetRepository.save(asset);
  }

  async update(id: string, data: Partial<Asset>): Promise<Asset> {
    const asset = await this.findOne(id);
    Object.assign(asset, data);
    return this.assetRepository.save(asset);
  }

  async remove(id: string): Promise<void> {
    const asset = await this.findOne(id);
    await this.assetRepository.remove(asset);
  }
}
