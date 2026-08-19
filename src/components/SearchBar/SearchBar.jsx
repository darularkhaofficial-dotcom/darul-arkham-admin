import { FiSearch } from "react-icons/fi";
import styles from "./SearchBar.module.css";

const SearchBar = () => {
  return (
    <div className={styles.search}>
      <FiSearch size={18} />

      <input
        type="text"
        placeholder="Search..."
      />
    </div>
  );
};

export default SearchBar;