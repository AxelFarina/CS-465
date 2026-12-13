import { Trip } from './trip';
import { User } from './user';

export interface Reservation {
    _id: string, // Internal primary key in MongoDB
    user: User | null,
    trip: Trip | null,
    travelers: number,
    perPerson: number,
    total: number,
    bookedOn: Date
}
