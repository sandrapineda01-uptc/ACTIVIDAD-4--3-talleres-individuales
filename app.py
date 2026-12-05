import streamlit as st
import joblib
import pandas as pd

st.set_page_config(page_title="Predictor Logístico E-Commerce", page_icon="📦", layout="centered")

# Cargar modelo y pre-procesamiento
artifact = joblib.load('modelo_taller.joblib')
model = artifact['model']
scaler = artifact['scaler']
encoder_columns = artifact['encoder_columns']
target_column = artifact['target_column']

st.title('📦 Sistema Predictivo de Estado de Órdenes (E-Commerce)')
st.markdown('Ingresa las características de la orden para estimar su estado final y la probabilidad por categoría.')

# Generar inputs dinámicos basados en las columnas esperadas
input_data = {}
cols = st.columns(2)
idx = 0
for col in encoder_columns:
    if col == target_column:
        continue
    with cols[idx % 2]:
        val = st.number_input(f'{col}', value=0.0)
        input_data[col] = val
    idx += 1

if st.button('Predecir Estado y Probabilidades', type='primary'):
    try:
        df_input = pd.DataFrame([input_data])
        num_cols = list(scaler.feature_names_in_)
        df_input[num_cols] = scaler.transform(df_input[num_cols])

        pred = model.predict(df_input)[0]
        st.success(f'### Estado Predicho: **{pred}**')

        # Mostrar probabilidades si el modelo soporta predict_proba
        if hasattr(model, 'predict_proba'):
            probs = model.predict_proba(df_input)[0]
            df_probs = pd.DataFrame({
                'Estado': model.classes_,
                'Probabilidad (%)': (probs * 100).round(2)
            }).sort_values('Probabilidad (%)', ascending=False)

            st.subheader('Distribución de Probabilidades')
            st.dataframe(df_probs, use_container_width=True, hide_index=True)
            st.bar_chart(df_probs.set_index('Estado'))

    except Exception as e:
        st.error(f'Error al predecir: {e}')
