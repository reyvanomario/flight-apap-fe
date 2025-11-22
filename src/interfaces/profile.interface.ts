export interface EndUser {
    id: string;
    name: string;
    gender: string;
    location: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
    isDeleted: boolean;
    roleName: string;
}

export interface EndUserRequest {
    id?: string;
    name: string;
    gender: boolean;
    email: string;
    username?: string;
    password?: string;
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

