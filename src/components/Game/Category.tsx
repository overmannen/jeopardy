import { JSX } from "react";
import Card from "./Card";
import { Category as CategoryType } from "../../types";

type CategoryProps = {
  category: CategoryType;
};

const Category = ({ category }: CategoryProps): JSX.Element => (
  <div className="category">
    <h3 className="category-title">{category.name}</h3>
    {category.cards.map((card) => (
      <Card key={card.id} card={card} />
    ))}
  </div>
);

export default Category;
