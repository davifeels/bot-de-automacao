import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import { CurrentUser, AuthenticatedUser } from '@common/decorators/current-user.decorator';
import { FinanceService } from '../application/finance.service';
import { CreateTransactionDto } from '../application/dto/create-transaction.dto';

function startOf(unit: 'day' | 'week' | 'month', date = new Date()): Date {
  const d = new Date(date);
  if (unit === 'day') d.setHours(0, 0, 0, 0);
  if (unit === 'week') {
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
  }
  if (unit === 'month') {
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
  }
  return d;
}

@ApiTags('finance')
@Controller()
export class FinanceController {
  constructor(private readonly finance: FinanceService) {}

  @Post('transactions')
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTransactionDto) {
    return this.finance.create(user.id, dto);
  }

  @Get('transactions')
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('type') type?: TransactionType,
  ) {
    return this.finance.findAll(user.id, from ? new Date(from) : undefined, to ? new Date(to) : undefined, type);
  }

  @Delete('transactions/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.finance.remove(user.id, id);
  }

  @Get('finance/reports/daily')
  dailyReport(@CurrentUser() user: AuthenticatedUser) {
    return this.finance.report(user.id, startOf('day'), new Date());
  }

  @Get('finance/reports/weekly')
  weeklyReport(@CurrentUser() user: AuthenticatedUser) {
    return this.finance.report(user.id, startOf('week'), new Date());
  }

  @Get('finance/reports/monthly')
  monthlyReport(@CurrentUser() user: AuthenticatedUser) {
    return this.finance.report(user.id, startOf('month'), new Date());
  }
}
