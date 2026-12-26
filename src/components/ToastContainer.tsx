import React from "react";
import { Toast, ToastContainerProps } from "react-bootstrap";
import { createPortal } from "react-dom";
import { ToastType } from '../contexts/app-context';

const Wrapper = {
    position: 'absolute',
    right: 0,
    top: 0,
}

export const ToastContainer = ({ toasts }: { toasts: ToastType[] }) => {
    return createPortal(
        <>
            {toasts.map(item => (
                <Toast key={item.id}>{item.content}</Toast>
            ))}
        </>,
        document.body
    );
}