
export interface ILocation {
  id: number;
  name: string;
  description: string;
}

export async function fetchLocations(): Promise<ILocation[]> {
  const response = await fetch("http://localhost:8000/api/locations/all");

  if (!response.ok) {
    throw new Error("Не вдалося завантажити місця розташування");
  }

  const result = await response.json();
  return result.data;
}
