export interface PaginatedResponse<T> {
	count: number;
	total_pages: number;
	current_page: number;
	next_page: string | null;
	prev_page: string | null;
	results: T[];
}
