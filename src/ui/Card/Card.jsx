import styles from "./Card.module.css";

const Card = ({
  children,
  className = "",
  padding = "md",
  hover = false,
  onClick,
}) => {
  return (
    <div
      className={`
        ${styles.card}
        ${styles[padding]}
        ${hover ? styles.hover : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;