import { DigitalTwinScenarioRequest, DigitalTwinScenarioResponse } from '../types';
import { apiRequest } from './api';

export function simulateCoolingScenario(
  payload: DigitalTwinScenarioRequest
): Promise<DigitalTwinScenarioResponse> {
  return apiRequest<DigitalTwinScenarioResponse>('/api/digital-twin/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
