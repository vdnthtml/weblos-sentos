export interface NavItem {
    id: string;
    label: string;
    href: string;
}

export enum GeminiStatus {
    IDLE = 'IDLE',
    LOADING = 'LOADING',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR'
}
