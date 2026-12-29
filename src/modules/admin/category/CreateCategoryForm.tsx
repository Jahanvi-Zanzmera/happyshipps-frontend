import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryData } from './category';

interface Props {
    handleCreateCategory: (data: CategoryData) => void;
    formState: CategoryData;
    loading: boolean;
}

const CreateCategoryForm: React.FC<Props> = ({
    handleCreateCategory,
    formState,
    loading
}) => {
    const [form, setForm] = React.useState<CategoryData>(formState);
    const [itemInput, setItemInput] = React.useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleCreateCategory(form);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddItem = () => {
        if (itemInput.trim()) {
            setForm(prev => ({
                ...prev,
                items: [...prev.items, itemInput.trim()]
            }));
            setItemInput('');
        }
    };

    const handleRemoveItem = (index: number) => {
        setForm(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="category">Category</label>
                <Input
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="Enter category name"
                    required
                />
            </div>
            <div>
                <label htmlFor="items">Items</label>
                <div className="flex gap-2">
                    <Input
                        id="itemInput"
                        value={itemInput}
                        onChange={(e) => setItemInput(e.target.value)}
                        placeholder="Enter item name"
                    />
                    <Button type="button" onClick={handleAddItem}>Add</Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                    {form.items.map((item, index) => (
                        <div key={index} className="bg-gray-100 px-2 py-1 rounded flex items-center">
                            <span>{item}</span>
                            <button
                                type="button"
                                onClick={() => handleRemoveItem(index)}
                                className="ml-2 text-red-500"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            <div>
                <label htmlFor="HSNCode">HSN Code</label>
                <Input
                    id="HSNCode"
                    name="HSNCode"
                    value={form.HSNCode}
                    onChange={handleChange}
                    placeholder="Enter HSN Code"
                    required
                />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={loading}>
                    {loading ? "Processing..." : "Save"}
                </Button>
            </div>
        </form>
    );
};

export default CreateCategoryForm;