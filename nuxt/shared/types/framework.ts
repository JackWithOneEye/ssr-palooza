export interface Framework {
  id: number;
  name: string;
  description: string;
  isPoop: boolean;
}

export type FrameworkInput = Omit<Framework, 'id'>;

export type FrameworksQuery = {
  orderBy?: string;
  name?: string;
  description?: string;
  isPoop?: string;
};

export interface FormFlash extends FrameworkInput {
  path: string;
  message: string;
}
