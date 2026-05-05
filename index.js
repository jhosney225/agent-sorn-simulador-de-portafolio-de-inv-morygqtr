```javascript
const fs = require('fs');
const path = require('path');

// Clase principal para gestionar el portafolio
class PortfolioSimulator {
  constructor() {
    this.portfolio = {};
    this.history = [];
    this.startDate = new Date();
    this.currentDate = new Date();
  }

  addAsset(symbol, name, shares, purchasePrice) {
    this.portfolio[symbol] = {
      name,
      shares,
      purchasePrice,
      currentPrice: purchasePrice,
      history: [{ date: this.currentDate.toISOString(), price: purchasePrice }]
    };
    console.log(`✓ Activo agregado: ${symbol} - ${name}`);
  }

  updatePrice(symbol, newPrice, daysForward = 0) {
    if (!this.portfolio[symbol]) {
      console.error(`✗ Activo ${symbol} no encontrado`);
      return;
    }

    const date = new Date(this.currentDate);
    date.setDate(date.getDate() + daysForward);

    this.portfolio[symbol].currentPrice = newPrice;
    this.portfolio[symbol].history.push({
      date: date.toISOString(),
      price: newPrice
    });
  }

  simulatePriceMovement(days = 30, volatility = 0.02) {
    for (let day = 1; day <= days; day++) {
      for (const symbol in this.portfolio) {
        const asset = this.portfolio[symbol];
        const lastPrice = asset.currentPrice;
        const change = (Math.random() - 0.5) * 2 * volatility;
        const newPrice = lastPrice * (1 + change);
        this.updatePrice(symbol, parseFloat(newPrice.toFixed(2)), day);
      }
    }
    console.log(`✓ Simulación de ${days} días completada`);
  }

  getPortfolioValue(date = null) {
    let totalValue = 0;
    const targetDate = date ? new Date(date) : this.currentDate;

    for (const symbol in this.portfolio) {
      const asset = this.portfolio[symbol];
      let price = asset.purchasePrice;

      for (const entry of asset.history) {
        const entryDate = new Date(entry.date);
        if (entryDate <= targetDate) {
          price = entry.price;
        } else {
          break;
        }
      }

      totalValue += asset.shares * price;
    }

    return parseFloat(totalValue.toFixed(2));
  }

  getInvestmentCost() {
    let totalCost = 0;
    for (const symbol in this.portfolio) {
      const asset = this.portfolio[symbol];
      totalCost += asset.shares * asset.purchasePrice;
    }
    return parseFloat(totalCost.toFixed(2));
  }

  getGainLoss() {
    const currentValue = this.getPortfolioValue();
    const investmentCost = this.getInvestmentCost();
    const gainLoss = currentValue - investmentCost;
    const percentage = ((gainLoss / investmentCost) * 100).toFixed(2);
    return { gainLoss: parseFloat(gainLoss.toFixed(2)), percentage };
  }

  getAssetBreakdown() {
    const breakdown = {};
    const totalValue = this.getPortfolioValue();

    for (const symbol in this.portfolio) {
      const asset = this.portfolio[symbol];
      const assetValue = asset.shares * asset.currentPrice;
      breakdown[symbol] = {
        name: asset.name,
        shares: asset.shares,
        currentPrice: asset.currentPrice,
        value: parseFloat(assetValue.toFixed(2)),
        percentage: parseFloat(((assetValue / totalValue) * 100).toFixed(2))
      };
    }

    return breakdown;
  }

  generateReport() {
    const report = {
      date: new Date().toISOString(),
      portfolioValue: this.getPortfolioValue(),
      investmentCost: this.getInvestmentCost(),
      gainLoss: this.getGainLoss(),
      breakdown: this.getAssetBreakdown(),
      history: this.getHistoricalData()
    };
    return report;
  }

  getHistoricalData() {
    const historicalData = {};

    for (const symbol in this.portfolio) {
      historicalData[symbol] = this.portfolio[symbol].history;
    }

    return historicalData;
  }

  exportToJSON(filename = 'portfolio_report.json') {
    const report = this.generateReport();
    fs.writeFileSync(filename, JSON.stringify(report, null, 2));
    console.log(`✓ Reporte exportado a: ${filename}`);
  }

  exportToCSV(filename = 'portfolio_history.csv') {
    let csv = 'Date,Symbol,Price,Portfolio_Value\n';

    const dates = new Set();
    for (const symbol in this.portfolio) {
      this.portfolio[symbol].history.forEach(entry => {
        dates.add(entry.date);
      });
    }

    const sortedDates = Array.from(dates).sort();

    for (const date of sortedDates) {
      let row = date;
      for (const symbol in this.portfolio) {
        const asset = this.portfolio[symbol];
        const entry = asset.history.find(h => h.date === date);
        if (entry) {
          row += `,${symbol},${entry.price}`;
        }
      }
      row += `,${this.getPortfolioValue(date)}`;
      csv += row + '\n';
    }

    fs.writeFileSync(filename, csv);
    console.log(`✓ Historial exportado a: ${filename}`);
  }
}

// Clase para generar g