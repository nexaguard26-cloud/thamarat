import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from './entities/inventory.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
  ) {}

  async findAll(options?: { category?: string; status?: string; warehouseId?: string }) {
    const queryBuilder = this.inventoryRepository.createQueryBuilder('inventory');

    if (options?.category) {
      queryBuilder.andWhere('inventory.category = :category', { category: options.category });
    }
    if (options?.status) {
      queryBuilder.andWhere('inventory.status = :status', { status: options.status });
    }
    if (options?.warehouseId) {
      queryBuilder.andWhere('inventory.warehouse_id = :warehouseId', { warehouseId: options.warehouseId });
    }

    return queryBuilder.orderBy('inventory.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({ where: { id } });
    if (!inventory) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }
    return inventory;
  }

  async create(data: Partial<Inventory>): Promise<Inventory> {
    const lastInventory = await this.inventoryRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const itemSeq = lastInventory.length > 0
      ? parseInt(lastInventory[0].item_number.split('-').pop() || '0') + 1
      : 1;
    const itemNumber = `INV-${new Date().getFullYear()}-${String(itemSeq).padStart(4, '0')}`;

    const inventory = this.inventoryRepository.create({
      ...data,
      item_number: itemNumber,
    });
    return this.inventoryRepository.save(inventory);
  }

  async update(id: string, data: Partial<Inventory>): Promise<Inventory> {
    const inventory = await this.findOne(id);
    Object.assign(inventory, data);
    return this.inventoryRepository.save(inventory);
  }

  async remove(id: string): Promise<void> {
    const inventory = await this.findOne(id);
    await this.inventoryRepository.remove(inventory);
  }

  async updateQuantity(id: string, quantity: number): Promise<Inventory> {
    const inventory = await this.findOne(id);
    inventory.quantity = quantity;
    inventory.total_value = Number(inventory.unit_cost) * quantity;
    return this.inventoryRepository.save(inventory);
  }
}
