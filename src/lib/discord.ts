import { Sale, EmployeeRequest, IngredientTransaction, MenuItem } from '../types';

// Discord webhook URLs for different events
const WEBHOOKS = {
  sales: 'https://discord.com/api/webhooks/1580376013005652109/VzPA4XKU0s_rbUXUp9kWwB7M7kX25wVvpXEl-v0fRnwMPqyz-hBDYjX0ijPsVQrAvgBf',
  requests: 'https://discord.com/api/webhooks/1397906042599374931/Z0SP0ERq2kKWwvFQb3cwrQSY1vwaoVcSAF8Wl_fpPQ0j9wS0iNjtyXi5kFzbSf5opdCi',
  stockIn: 'https://discord.com/api/webhooks/1397905927335706735/Kd-Ve8o6trBVa_pyLrgCwR8MC89Cr8GALvNpF1UXF3vrWXavpQqvXZnWgeKk6bAXn8dE',
  stockOut: 'https://discord.com/api/webhooks/1397905830300614730/juem4-EvgBye0yP7S5G8p6EdrE2-SWwfigixpP8DEDTfVr5XoOJ-sqr4Yu0_47s7PUva',
  menuStock: 'https://discord.com/api/webhooks/1397905598359797831/bwvlANaHqe7vHDpB7xSilMDmOrY3a9e-x-v3a2_Wpp9BKq4DHUuAGbSr87MPWWR-LB6x'
};

interface WebhookMessage {
  content?: string;
  embeds?: {
    title: string;
    description?: string;
    color?: number;
    fields?: {
      name: string;
      value: string;
      inline?: boolean;
    }[];
    timestamp?: string;
  }[];
}

const sendWebhook = async (url: string, message: WebhookMessage) => {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Discord webhook failed: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to send Discord webhook:', error);
  }
};

export const notifySale = async (sale: Sale, employeeName: string) => {
  const items = sale.items.map(item => 
    `${item.quantity}x ${item.menuItem.name} (Rp ${item.menuItem.price.toLocaleString()})`
  ).join('\n');

  const message: WebhookMessage = {
    embeds: [{
      title: '🛍️ Penjualan Baru Tercatat',
      color: 0x00ff00,
      fields: [
        {
          name: 'Nama Penjual',
          value: employeeName,
          inline: true
        },
        {
          name: 'Total',
          value: `Rp ${sale.total.toLocaleString()}`,
          inline: true
        },
        {
          name: 'Komisi',
          value: `Rp ${sale.commission.employee.toLocaleString()}`,
          inline: true
        },
        {
          name: 'Items',
          value: items
        }
      ],
      timestamp: sale.timestamp
    }]
  };

  await sendWebhook(WEBHOOKS.sales, message);
};

export const notifyRequest = async (request: EmployeeRequest, employeeName: string) => {
  const message: WebhookMessage = {
    embeds: [{
      title: request.type === 'leave' ? '📅 Pengajuan Cuti' : '🚪 Pengunduran Diri',
      color: request.type === 'leave' ? 0x3498db : 0xe74c3c,
      fields: [
        {
          name: 'Karyawan',
          value: employeeName,
          inline: true
        },
        {
          name: 'Status',
          value: request.status.charAt(0).toUpperCase() + request.status.slice(1),
          inline: true
        },
        {
          name: 'Periode',
          value: request.type === 'leave' 
            ? `${request.startDate} to ${request.endDate}`
            : `From ${request.startDate}`,
          inline: true
        },
        {
          name: 'Alasan',
          value: request.reason
        }
      ],
      timestamp: request.createdAt
    }]
  };

  await sendWebhook(WEBHOOKS.requests, message);
};

export const notifyRequestUpdate = async (request: EmployeeRequest, employeeName: string) => {
  const message: WebhookMessage = {
    embeds: [{
      title: `✍️ Pengajuan ${request.status.toUpperCase()}`,
      color: request.status === 'approved' ? 0x2ecc71 : 0xe74c3c,
      fields: [
        {
          name: 'Karyawan',
          value: employeeName,
          inline: true
        },
        {
          name: 'Request Type',
          value: request.type.charAt(0).toUpperCase() + request.type.slice(1),
          inline: true
        },
        {
          name: 'Status',
          value: request.status.toUpperCase(),
          inline: true
        }
      ],
      timestamp: new Date().toISOString()
    }]
  };

  await sendWebhook(WEBHOOKS.requests, message);
};

export const notifyInventoryTransaction = async (
  transaction: IngredientTransaction, 
  ingredientName: string,
  newStock: number
) => {
  const isStockIn = transaction.type === 'in';
  const webhookUrl = isStockIn ? WEBHOOKS.stockIn : WEBHOOKS.stockOut;

  const message: WebhookMessage = {
    embeds: [{
      title: isStockIn ? '📦 Stock In' : '📤 Stock Out',
      color: isStockIn ? 0x2ecc71 : 0xe74c3c,
      fields: [
        {
          name: 'Ingredient',
          value: ingredientName,
          inline: true
        },
        {
          name: 'Jumlah',
          value: `${transaction.quantity}`,
          inline: true
        },
        {
          name: 'Stock Baru',
          value: `${newStock}`,
          inline: true
        },
        {
          name: isStockIn ? 'Source' : 'Usage',
          value: isStockIn ? transaction.source! : transaction.usage!
        },
        ...(isStockIn && transaction.price ? [{
          name: 'Price',
          value: `Rp ${transaction.price.toLocaleString()}`
        }] : [])
      ],
      timestamp: transaction.timestamp
    }]
  };

  try {
    await sendWebhook(webhookUrl, message);
  } catch (error) {
    console.error(`Failed to send ${isStockIn ? 'stock in' : 'stock out'} notification:`, error);
    // Continue with the transaction even if the webhook fails
  }
};

export const notifyMenuStockUpdate = async (
  menuItem: MenuItem,
  oldStock: number,
  newStock: number,
  note?: string
) => {
  const isStockIncrease = newStock > oldStock;
  const difference = Math.abs(newStock - oldStock);

  const message: WebhookMessage = {
    embeds: [{
      title: isStockIncrease ? '📦 Stock Menu Ditambah' : '📤 Stock Menu Dikurangi',
      color: isStockIncrease ? 0x2ecc71 : 0xe74c3c,
      fields: [
        {
          name: 'Menu Item',
          value: menuItem.name,
          inline: true
        },
        {
          name: 'Category',
          value: menuItem.category,
          inline: true
        },
        {
          name: 'Price',
          value: `Rp ${menuItem.price.toLocaleString()}`,
          inline: true
        },
        {
          name: 'Stock Change',
          value: `${oldStock} → ${newStock} (${isStockIncrease ? '+' : '-'}${difference})`,
          inline: true
        },
        ...(note ? [{
          name: 'Note',
          value: note
        }] : [])
      ],
      timestamp: new Date().toISOString()
    }]
  };

  try {
    await sendWebhook(WEBHOOKS.menuStock, message);
  } catch (error) {
    console.error('Failed to send menu stock update notification:', error);
  }
};
