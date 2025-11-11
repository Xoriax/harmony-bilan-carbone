import axios from 'axios'

export interface CO2CalculationResult {
  emissions: number
  unit: string
  source: string
  details?: any
}

class MyCO2Service {
  private baseUrl = 'https://api.myco2.fr/v1'
  private apiKey = process.env.MYCO2_API_KEY || ''

  async calculateEmissions(category: string, value: number, unit: string): Promise<CO2CalculationResult> {
    try {
      if (!this.apiKey) {
        return this.calculateOffline(category, value, unit)
      }

      const response = await axios.post(\\/calculate\, {
        category,
        value,
        unit
      }, {
        headers: {
          'Authorization': \Bearer \\,
          'Content-Type': 'application/json'
        }
      })

      return response.data
    } catch (error) {
      console.error('Erreur API MyCO2:', error)
      return this.calculateOffline(category, value, unit)
    }
  }

  private calculateOffline(category: string, value: number, unit: string): CO2CalculationResult {
    const factors: Record<string, number> = {
      'électricité': 0.057,
      'voiture': 0.193,
      'train': 0.032,
      'avion': 0.255,
      'chauffage_gaz': 0.227,
      'chauffage_fioul': 0.324,
      'papier': 0.9,
      'plastique': 6.0,
      'default': 0.1
    }

    const factor = factors[category] || factors.default
    const emissions = value * factor

    return {
      emissions: Math.round(emissions * 100) / 100,
      unit: 'kg CO2 eq',
      source: 'calcul_approximatif',
      details: {
        factor_used: factor,
        original_value: value,
        original_unit: unit
      }
    }
  }

  async getEmissionFactors(category?: string): Promise<any> {
    try {
      if (!this.apiKey) {
        return this.getOfflineFactors(category)
      }

      const url = category 
        ? \\/factors?category=\\
        : \\/factors\

      const response = await axios.get(url, {
        headers: {
          'Authorization': \Bearer \\
        }
      })

      return response.data
    } catch (error) {
      console.error('Erreur récupération facteurs:', error)
      return this.getOfflineFactors(category)
    }
  }

  private getOfflineFactors(category?: string) {
    const factors = {
      énergie: {
        électricité: { value: 0.057, unit: 'kg CO2/kWh' },
        gaz: { value: 0.227, unit: 'kg CO2/kWh' },
        fioul: { value: 0.324, unit: 'kg CO2/kWh' }
      },
      transport: {
        voiture: { value: 0.193, unit: 'kg CO2/km' },
        train: { value: 0.032, unit: 'kg CO2/km' },
        avion: { value: 0.255, unit: 'kg CO2/km' }
      },
      déchets: {
        papier: { value: 0.9, unit: 'kg CO2/kg' },
        plastique: { value: 6.0, unit: 'kg CO2/kg' },
        verre: { value: 0.5, unit: 'kg CO2/kg' }
      }
    }

    return category ? factors[category as keyof typeof factors] : factors
  }
}

export const myCO2Service = new MyCO2Service()
