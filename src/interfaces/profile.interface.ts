export interface EndUser {
    id: string;
    name: string;
    username: string;
    gender: string;
    location: string;
    email: string;
    createdAt: string;
    updatedAt: string;
    isDeleted: boolean;
    roleName: string;
    saldo?: number;
    phone?: string;
    listOfLocations?: string[];
}

export interface EndUserRequest {
    id?: string;
    name: string;
    gender: boolean;
    email: string;
    username?: string;
    password?: string;
    phone?: string;
    listOfLocations?: string[];
}

export interface RentalVendorRequest {
    id?: string;
    name: string;
    gender: boolean;
    email: string;
    username?: string;
    password?: string;
    phone: string;
    listOfLocations: string[];
}

export interface UpdateEndUserRequest {
    id: string;
    name: string;
    email: string;
    gender: boolean;
    username: string;
    roleName: string;
    password?: string;  
    saldo?: number; 
    phone?: string;
    listOfLocations?: string[];    
}


export interface CurrentUser {
    id: string;
    name: string;
    username: string;
    email: string;
    roleName: string;
}

export interface EndUserOptions {
    id: string;
    name?: string;
    gender: string;
}

