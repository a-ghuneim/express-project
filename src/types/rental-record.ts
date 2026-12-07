export interface RentalRecord {
  id: number;
  rental_date: string;
  return_date: string;
  book_id: number;
  reader_id: number;
  staff_id: number;
  created_at: Date;
  updated_at: Date;
}
