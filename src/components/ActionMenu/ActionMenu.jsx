import { useState, useRef, useEffect } from "react";
import { FiMoreVertical } from "react-icons/fi";

import styles from "./ActionMenu.module.css";


const ActionMenu = ({
  items = [],
}) => {

  const [open, setOpen] =
    useState(false);

  const menuRef = useRef(null);


  useEffect(() => {

    const handleClickOutside = (event) => {

      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }

    };


    document.addEventListener(
      "mousedown",
      handleClickOutside
    );


    return () => {

      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

    };

  }, []);



  return (

    <div
      className={styles.wrapper}
      ref={menuRef}
    >

      <button

        className={styles.button}

        onClick={() =>
          setOpen(!open)
        }

      >

        <FiMoreVertical size={20}/>

      </button>



      {open && (

        <div
          className={styles.menu}
        >

          {items.map(
            (item,index)=>{

              const Icon =
                item.icon;


              return (

                <button

                  key={index}

                  className={
                    `${styles.item}
                    ${
                      item.danger
                      ? styles.danger
                      :""
                    }`
                  }

                  onClick={()=>{

                    item.onClick();

                    setOpen(false);

                  }}

                >

                  {Icon && (
                    <Icon size={16}/>
                  )}

                  <span>
                    {item.label}
                  </span>

                </button>

              );

            }

          )}

        </div>

      )}

    </div>

  );

};


export default ActionMenu;