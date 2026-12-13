export interface User {
    _id?: string, // Internal primary key in MongoDB
    email: string,
    name: string,
    password?: string // only sent to set a new one
}
