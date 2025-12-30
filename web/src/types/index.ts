export interface PriceData {
    timestamp: number;
    price: number;
    type: 'history' | 'prediction';
}

export interface ApiResponse {
    timestamp: number;
    data: PriceData[];
    error?: string;
    details?: string;
}
